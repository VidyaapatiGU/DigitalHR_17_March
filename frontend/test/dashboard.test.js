import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActiveUsersForClients,
  getActiveClientReferenceIds,
} from '../src/utils/dashboard.js';

test('collects both client document IDs and linked login IDs', () => {
  const ids = getActiveClientReferenceIds([
    { _id: 'client-doc-1', user_id: 'client-login-1' },
    { _id: 'client-doc-2', user_id: { _id: 'client-login-2' } },
  ]);

  assert.deepEqual([...ids].sort(), [
    'client-doc-1',
    'client-doc-2',
    'client-login-1',
    'client-login-2',
  ]);
});

test('counts approved active users linked through either client reference', () => {
  const ids = getActiveClientReferenceIds([
    { _id: 'client-doc-1', user_id: 'client-login-1' },
  ]);
  const count = countActiveUsersForClients(
    [
      { active: true, approved: true, client_id: 'client-doc-1' },
      { active: true, approved: true, client_id: { _id: 'client-login-1' } },
      { active: false, approved: true, client_id: 'client-doc-1' },
      { active: true, approved: false, client_id: 'client-doc-1' },
      { active: true, approved: true, client_id: 'unlinked-client' },
    ],
    ids
  );

  assert.equal(count, 2);
});
