import path from 'path';
import ts from 'typescript';
import { test, expect, describe } from 'vitest';

const packageRoot = path.resolve(__dirname, '../../..');

// Type-checks a snippet against the published declarations in types/
function typeCheck (code: string): string[] {
  const configPath = path.join(packageRoot, 'tsconfig.json');
  const { config } = ts.readConfigFile(configPath, ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, packageRoot);
  const compilerOptions = { ...options, noEmit: true, incremental: false };

  const fileName = path.join(packageRoot, '__tests__', '__element_types_snippet__.ts');
  const host = ts.createCompilerHost(compilerOptions);
  const getSourceFile = host.getSourceFile;
  host.getSourceFile = (name, languageVersion, ...rest) => {
    if (path.resolve(name) === fileName) return ts.createSourceFile(name, code, languageVersion);
    return getSourceFile(name, languageVersion, ...rest);
  };

  const program = ts.createProgram([fileName], compilerOptions, host);
  return ts.getPreEmitDiagnostics(program, program.getSourceFile(fileName))
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
}

describe('@dbml/core - model_structure type declarations', () => {
  test('elements expose the id assigned at runtime', () => {
    const errors = typeCheck(`
      import type { Schema, Field, Check, Endpoint, EnumValue, Index, IndexColumn } from '../types/model_structure';

      export function ids (
        schema: Schema, field: Field, check: Check, endpoint: Endpoint,
        enumValue: EnumValue, index: Index, indexColumn: IndexColumn,
      ): number[] {
        return [schema.id, field.id, check.id, endpoint.id, enumValue.id, index.id, indexColumn.id];
      }
    `);

    expect(errors).toEqual([]);
  });
});
