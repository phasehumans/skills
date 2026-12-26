#!/usr/bin/env node
// A PreToolUse hook: stops Git commands that destroy work. It reads the tool call as JSON from
// standard input. Exit code 2 blocks the command, and standard error tells the agent why.
//
//   node guard-git.mts [--allow <rule>] [--block push]
//
// It is a guard against accidents: a command inside a script file or a Git alias is not seen.
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

/** what each rule stops, and what the agent can say about it */
const RULES = {
    'force-push': 'a force push can delete the commits of other people',
    'force-with-lease': 'a force push replaces commits on the remote',
    'delete-remote': 'it deletes a branch on the remote',
    'reset-hard': 'reset --hard throws away work that is not committed',
    clean: 'clean -f deletes files that Git does not know, and they cannot come back',
    discard: 'it throws away changes that are not committed',
    'delete-branch': 'branch -D deletes a branch with commits that may be nowhere else',
    'drop-stash': 'it deletes stashed work',
    push: 'pushing is not allowed here',
} as const
export type Rule = keyof typeof RULES
const isRule = (name: string): name is Rule => Object.hasOwn(RULES, name)

/** the text of a heredoc is data, such as a commit message: "git reset --hard" in it does not run */
const withoutHeredocs = (text: string) =>
    text.replace(/(?<!<)<<-?[ \t]*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n(?:[\s\S]*?\n)??[ \t]*\2(?=[\s)]|$)/g, '$3')

/** splits a shell text into commands of words. The text of $(...) and `...` comes as a command too */
export const readCommands = (input: string): string[][] => {
    const text = withoutHeredocs(input)
    const commands: string[][] = []
    let words: string[] = []
    let word: string | null = null
    let quote = ''
    const endWord = () => {
        if (word !== null) words.push(word)
        word = null
    }
    const endCommand = () => {
        endWord()
        if (words.length > 0) commands.push(words)
        words = []
    }
    /** reads $(...) or `...` that starts at "from", and gives the place of its last character */
    const readInner = (from: number, open: string, close: string): number => {
        let depth = 1
        let at = from
        for (; at < text.length; at++) {
            if (text[at] === '\\') at++
            else if (text[at] === close && --depth === 0) break
            else if (text[at] === open) depth++
        }
        commands.push(...readCommands(text.slice(from, at)))
        word = `${word ?? ''}$()`
        return at
    }
    for (let i = 0; i < text.length; i++) {
        const char = text[i] ?? ''
        if (quote === "'") {
            if (char === "'") quote = ''
            else word += char
        } else if (char === '\\') {
            // a line that goes on is not a new command
            if (text[++i] !== '\n') word = `${word ?? ''}${text[i] ?? ''}`
        } else if (char === '$' && text[i + 1] === '(') {
            i = readInner(i + 2, '(', ')')
        } else if (char === '`') {
            i = readInner(i + 1, '', '`')
        } else if (quote === '"') {
            if (char === '"') quote = ''
            else word += char
        } else if (char === '"' || char === "'") {
            quote = char
            word ??= ''
        } else if (char === '#' && word === null) {
            while (i + 1 < text.length && text[i + 1] !== '\n') i++
        } else if (/[;&|(){}\n]/.test(char)) {
            // "2>&1" is not the end of a command, and "@{u}" is one word
            if (char === '&' && /[<>]$/.test(word ?? '')) word += char
            else if (/[{}]/.test(char) && word !== null) word += char
            else endCommand()
        } else if (/\s/.test(char)) {
            endWord()
        } else {
            word = `${word ?? ''}${char}`
        }
    }
    endCommand()
    return commands
}

const SHELLS = /^(ba|z|da|k)?sh$/
const baseName = (word: string) => (word.split(/[\\/]/).pop() ?? '').replace(/\.exe$/, '')
/** the options of Git itself that have a value in the next word: git -C folder reset */
const GIT_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path', '--config-env'])

/** "-fd" has the letter f, and "--force" is the long name */
const hasFlag = (args: string[], letter: string, long: string) =>
    args.some((arg) => arg === long || (letter !== '' && /^-[A-Za-z]+$/.test(arg) && arg.includes(letter)))
/** a path that means everything here */
const isEverything = (arg: string) => ['.', './', '*', ':/', ':/*', '..', '../'].includes(arg)

const ruleOfGit = (words: string[]): Rule[] => {
    let at = 0
    while (words[at]?.startsWith('-')) at += GIT_VALUE.has(words[at] ?? '') ? 2 : 1
    const name = words[at]
    const all = words.slice(at + 1)
    const end = all.indexOf('--')
    // after "--" come only paths
    const args = end < 0 ? all : all.slice(0, end)
    const found: Rule[] = []
    const add = (rule: Rule, when: boolean) => when && found.push(rule)

    if (name === 'push') {
        const dry = hasFlag(args, 'n', '--dry-run')
        if (dry) return []
        const refs = args.filter((arg) => !arg.startsWith('-')).slice(1)
        add('force-push', hasFlag(args, 'f', '--force') || args.includes('--mirror') || refs.some((ref) => ref.startsWith('+')))
        add('force-with-lease', args.some((arg) => arg.startsWith('--force-with-lease')))
        add('delete-remote', hasFlag(args, 'd', '--delete') || args.includes('--prune') || refs.some((ref) => /^:./.test(ref)))
        found.push('push')
    } else if (name === 'reset') {
        add('reset-hard', args.includes('--hard'))
    } else if (name === 'clean') {
        add('clean', hasFlag(args, 'f', '--force') && !hasFlag(args, 'n', '--dry-run'))
    } else if (name === 'checkout') {
        add('discard', hasFlag(args, 'f', '--force') || all.some(isEverything))
    } else if (name === 'switch') {
        add('discard', hasFlag(args, 'f', '--force') || args.includes('--discard-changes'))
    } else if (name === 'restore') {
        const onlyIndex = hasFlag(args, 'S', '--staged') && !hasFlag(args, 'W', '--worktree')
        add('discard', !onlyIndex && all.some(isEverything))
    } else if (name === 'branch') {
        add('delete-branch', hasFlag(args, 'D', '-D') || (hasFlag(args, 'd', '--delete') && hasFlag(args, 'f', '--force')))
    } else if (name === 'stash') {
        add('drop-stash', args[0] === 'drop' || args[0] === 'clear')
    }
    return found
}

/** every rule that a shell command breaks */
export const findRules = (command: string): Rule[] =>
    readCommands(command).flatMap((words) => {
        // the program can come after "sudo", "env A=1", "time", "xargs -n 1" or "then"
        const git = words.findIndex((word) => baseName(word) === 'git')
        const shell = words.findIndex((word) => SHELLS.test(baseName(word)))
        const starts = (at: number) => at >= 0 && words.slice(0, at).every((word) => /^(-.*|\d+[smhd]?|\w+=.*|!|\$\(\))$/.test(word) || BEFORE.has(baseName(word)))
        if (starts(git)) return ruleOfGit(words.slice(git + 1))
        if (starts(shell)) {
            const at = words.findIndex((word, index) => index > shell && /^-[a-z]*c$/.test(word))
            return at < 0 ? [] : findRules(words[at + 1] ?? '')
        }
        return words[0] === 'eval' ? findRules(words.slice(1).join(' ')) : []
    })
const BEFORE = new Set(['sudo', 'env', 'command', 'exec', 'time', 'nohup', 'nice', 'xargs', 'timeout', 'then', 'do', 'else', 'if', 'while', 'until'])

/** the rules that are on, from the words after the file name */
export const readRules = (args: string[]): Set<Rule> => {
    const on = new Set(Object.keys(RULES).filter((rule): rule is Rule => rule !== 'push'))
    for (let i = 0; i < args.length; i += 2) {
        const rule = args[i + 1] ?? ''
        if (!['--allow', '--block'].includes(args[i] ?? '') || !isRule(rule)) {
            throw new Error(`Use --allow or --block with one of: ${Object.keys(RULES).join(', ')}`)
        }
        if (args[i] === '--allow') on.delete(rule)
        else on.add(rule)
    }
    return on
}

/** the shell command of the tool call. Some agents send the input of the tool as a JSON text */
const readCommand = (text: string): string => {
    const { tool_input: input } = JSON.parse(text) as { tool_input?: unknown }
    const value = (typeof input === 'string' ? JSON.parse(input) : input) as { command?: unknown } | null | undefined
    return typeof value?.command === 'string' ? value.command : ''
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
    try {
        const on = readRules(process.argv.slice(2))
        const rule = findRules(readCommand(fs.readFileSync(0, 'utf8'))).find((item) => on.has(item))
        if (rule) {
            console.error(
                `git-guardrails stopped this command (${rule}): ${RULES[rule]}. Do not try another way. Tell the user what you wanted to run and why, and let them run it.`
            )
            process.exitCode = 2
        }
    } catch (error) {
        // code 1: the agent goes on, and the user sees that the guard does not work
        console.error(`git-guardrails cannot check the command: ${error instanceof Error ? error.message : error}`)
        process.exitCode = 1
    }
}
