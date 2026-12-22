import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reserveAssetInventory } from '../src/lib/inventory';

test('concurrent reservations cannot decrement inventory below zero', async () => {
  let available = 1;
  const assets = {
    async updateMany({ where, data }: {
      where: { id: string; tenant_id: string; available: { gte: number } };
      data: { available: { decrement: number } };
    }) {
      assert.equal(where.id, 'asset-id');
      assert.equal(where.tenant_id, 'tenant-id');
      if (available < where.available.gte) return { count: 0 };
      available -= data.available.decrement;
      return { count: 1 };
    },
  };

  const results = await Promise.all([
    reserveAssetInventory(assets, 'asset-id', 'tenant-id', 1),
    reserveAssetInventory(assets, 'asset-id', 'tenant-id', 1),
  ]);

  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(available, 0);
});

test('request end time must be after its start time', async () => {
  process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5432/test';
  const { CreateRequestSchema } = await import('../src/routes/requests');
  const baseRequest = {
    asset_id: '00000000-0000-4000-8000-000000000001',
    start_time: '2026-12-21T10:00:00.000Z',
    end_time: '2026-12-21T11:00:00.000Z',
  };

  assert.equal(CreateRequestSchema.safeParse(baseRequest).success, true);
  assert.equal(
    CreateRequestSchema.safeParse({
      ...baseRequest,
      end_time: baseRequest.start_time,
    }).success,
    false,
  );
});
