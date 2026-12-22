interface AssetInventoryUpdater {
  updateMany(args: {
    where: {
      id: string;
      tenant_id: string;
      available: { gte: number };
    };
    data: { available: { decrement: number } };
  }): Promise<{ count: number }>;
}

export async function reserveAssetInventory(
  assets: AssetInventoryUpdater,
  assetId: string,
  tenantId: string,
  quantity: number,
): Promise<boolean> {
  const result = await assets.updateMany({
    where: {
      id: assetId,
      tenant_id: tenantId,
      available: { gte: quantity },
    },
    data: { available: { decrement: quantity } },
  });

  return result.count === 1;
}
