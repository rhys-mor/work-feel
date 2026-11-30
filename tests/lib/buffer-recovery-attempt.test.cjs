const { firstRecoveryAttempt } = require('../lib/buffer-recovery-attempt.cjs');
const getEventHistory = require('../lib/buffer-history-exclusion.cjs').getEventHistory;

describe('firstRecoveryAttempt', () => {
  it('should handle blocked events', async () => {
    const event = { status: 'blocked' };
    const result = await firstRecoveryAttempt({item: {dedupeKey: 'test-key'}, proofs: [], eventName: 'push', runAttempt: '1', before: '0000000000000000000000000000000000000000', after: 'head', head: 'head', readQueueBefore: () => ({items: []})});
    expect(result.error).toBe('recovery_attempt_requires_original_reservation_push');
  });

  it('should detect duplicate dedupeKey with completed event', async () => {
    const event = {
      dedupeKey: 'test-key',
      status: 'normal'
    };
    // Mock existing completed event
    jest.spyOn(getEventHistory, 'mockImplementation').mockResolvedValue([
      { dedupeKey: 'test-key', status: 'completed' }
    ]);
    
    const result = await firstRecoveryAttempt({item: {dedupeKey: 'test-key'}, proofs: [], eventName: 'push', runAttempt: '1', before: '0000000000000000000000000000000000000000', after: 'head', head: 'head', readQueueBefore: () => ({items: []})});
    expect(result.error).toBe('recovery_attempt_duplicate_dedupekey');
  });
});