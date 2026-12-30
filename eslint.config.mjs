import nx from '@nx/eslint-plugin'
import ts from 'typescript-eslint'
import depConstraints from './boundaries.json' with {type:'json'}
export default [{ignores:['**/.next/**','**/dist/**','**/.sanity/**','**/next-env.d.ts','**/*.generated.ts']},{files:['**/*.ts','**/*.tsx'],languageOptions:{parser:ts.parser},plugins:{'@nx':nx,'@typescript-eslint':ts.plugin},rules:{'@nx/enforce-module-boundaries':['error',{depConstraints}], '@typescript-eslint/no-unused-vars':'error','@typescript-eslint/no-explicit-any':'error'}}]
