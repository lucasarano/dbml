import { describe, expect, test, vi } from 'vitest';
import { connector } from '../src/index';

type Row = Record<string, string>;
type Complete = (err: Error | null, stmt: unknown, rows: Row[]) => void;

const { rowsByCommand } = vi.hoisted(() => ({
  rowsByCommand: {
    'SHOW PRIMARY KEYS': [
      { schema_name: 'PUBLIC', table_name: 'USERS', column_name: 'ID', constraint_name: 'USERS_PK' },
    ],
    'SHOW UNIQUE KEYS': [
      { schema_name: 'PUBLIC', table_name: 'USERS', column_name: 'EMAIL', constraint_name: 'USERS_EMAIL_UNIQUE' },
      { schema_name: 'PUBLIC', table_name: 'USERS', column_name: 'USERNAME', constraint_name: 'USERS_USERNAME_UNIQUE' },
    ],
  } as Record<string, Row[]>,
}));

// No Snowflake server is available in the tests, so the driver answers the key queries with fixed rows
vi.mock('snowflake-sdk', () => ({
  default: {
    configure: () => {},
    createConnection: () => ({
      connect: (callback: (err: Error | null) => void) => callback(null),
      execute: ({ sqlText, complete }: { sqlText: string; complete: Complete }) => {
        const command = Object.keys(rowsByCommand).find((c) => sqlText.includes(c));
        complete(null, null, command ? rowsByCommand[command] : []);
      },
      destroy: (callback: (err: Error | null) => void) => callback(null),
    }),
  },
}));

describe('@dbml/connector snowflake', () => {
  test('keeps every single-column primary and unique key of a table', async () => {
    const connection = 'SERVER=account;UID=user;PWD=password;DATABASE=DB;WAREHOUSE=WH';
    const schemaJson = await connector.fetchSchemaJson(connection, 'snowflake');

    expect(schemaJson.tableConstraints['PUBLIC.USERS']).toEqual({
      ID: { pk: true, checks: [] },
      EMAIL: { unique: true, checks: [] },
      USERNAME: { unique: true, checks: [] },
    });
  });
});
