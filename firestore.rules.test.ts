export const DIRTY_DOZEN_PAYLOADS = [
  { name: '01_unauthenticated_create', auth: null, op: 'create', docId: 'score_01', expected: 'PERMISSION_DENIED' },
  { name: '02_unverified_email_create', auth: { uid: 'user_a', token: { email_verified: false } }, op: 'create', docId: 'score_02', expected: 'PERMISSION_DENIED' },
  { name: '03_owner_spoofing', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_03', data: { ownerId: 'user_b' }, expected: 'PERMISSION_DENIED' },
  { name: '04_shadow_ghost_field', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_04', data: { ownerId: 'user_a', isVerified: true }, expected: 'PERMISSION_DENIED' },
  { name: '05_score_overflow', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_05', data: { ownerId: 'user_a', puan: 99999 }, expected: 'PERMISSION_DENIED' },
  { name: '06_question_count_mismatch', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_06', data: { ownerId: 'user_a', dogruSayisi: 18, yanlisSayisi: 10 }, expected: 'PERMISSION_DENIED' },
  { name: '07_streak_exceeds_correct', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_07', data: { ownerId: 'user_a', dogruSayisi: 4, enYuksekSeri: 12 }, expected: 'PERMISSION_DENIED' },
  { name: '08_forged_client_timestamp', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'score_08', data: { ownerId: 'user_a', createdAt: '2020-01-01T00:00:00Z' }, expected: 'PERMISSION_DENIED' },
  { name: '09_path_id_poisoning', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'create', docId: 'bad$id/with spaces', expected: 'PERMISSION_DENIED' },
  { name: '10_immutable_score_update', auth: { uid: 'user_a', token: { email_verified: true } }, op: 'update', docId: 'score_10', data: { puan: 4500 }, expected: 'PERMISSION_DENIED' },
  { name: '11_delete_other_users_score', auth: { uid: 'user_b', token: { email_verified: true } }, op: 'delete', docId: 'score_owned_by_user_a', expected: 'PERMISSION_DENIED' },
  { name: '12_unscoped_list_without_visibility_filter', auth: null, op: 'list', query: 'collection("puanlar")', expected: 'PERMISSION_DENIED' },
] as const;
