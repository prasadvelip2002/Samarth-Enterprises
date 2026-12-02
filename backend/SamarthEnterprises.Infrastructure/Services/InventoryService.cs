using Microsoft.EntityFrameworkCore;
using SamarthEnterprises.Application.Common;
using SamarthEnterprises.Application.DTOs;
using SamarthEnterprises.Application.Interfaces;
using SamarthEnterprises.Domain.Entities;
using SamarthEnterprises.Infrastructure.Data;

namespace SamarthEnterprises.Infrastructure.Services;

public class InventoryService : IInventoryService
{
    private readonly AppDbContext _db;

    public InventoryService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<InventoryDto>> GetInventoryAsync(bool lowStockOnly = false)
    {
        var query = _db.Inventories
            .Include(i => i.Product).ThenInclude(p => p.Category)
            .Where(i => !i.Product.IsDeleted);

        if (lowStockOnly)
        {
            query = query.Where(i => (i.StockQuantity - i.ReservedQuantity) <= i.LowStockThreshold);
        }

        return await query
            .OrderBy(i => i.StockQuantity - i.ReservedQuantity)
            .Select(i => new InventoryDto(
                i.Id,
                i.ProductId,
                i.Product.Name,
                i.Product.Sku,
                i.Product.Category.Name,
                i.StockQuantity,
                i.ReservedQuantity,
                Math.Max(0, i.StockQuantity - i.ReservedQuantity),
                i.LowStockThreshold,
                (i.StockQuantity - i.ReservedQuantity) <= i.LowStockThreshold,
                i.WarehouseLocation,
                i.UpdatedAt
            ))
            .ToListAsync();
    }

    public async Task<InventoryDto> UpdateInventoryAsync(Guid productId, Guid performedByUserId, UpdateInventoryRequest request)
    {
        var inventory = await _db.Inventories
            .Include(i => i.Product).ThenInclude(p => p.Category)
            .FirstOrDefaultAsync(i => i.ProductId == productId)
            ?? throw new AppException("Inventory record not found for product.", 404);

        var prev = inventory.StockQuantity;
        var next = Math.Max(0, prev + request.QuantityChange);

        inventory.StockQuantity = next;
        if (request.LowStockThreshold.HasValue)
        {
            inventory.LowStockThreshold = Math.Max(0, request.LowStockThreshold.Value);
        }
        inventory.UpdatedAt = DateTime.UtcNow;

        _db.InventoryTransactions.Add(new InventoryTransaction
        {
            InventoryId = inventory.Id,
            ProductId = productId,
            TransactionType = request.TransactionType,
            QuantityChange = next - prev,
            PreviousQuantity = prev,
            NewQuantity = next,
            Notes = request.Notes?.Trim() ?? "Manual inventory update",
            PerformedByUserId = performedByUserId
        });

        await _db.SaveChangesAsync();

        var available = Math.Max(0, inventory.StockQuantity - inventory.ReservedQuantity);
        return new InventoryDto(
            inventory.Id,
            inventory.ProductId,
            inventory.Product.Name,
            inventory.Product.Sku,
            inventory.Product.Category.Name,
            inventory.StockQuantity,
            inventory.ReservedQuantity,
            available,
            inventory.LowStockThreshold,
            available <= inventory.LowStockThreshold,
            inventory.WarehouseLocation,
            inventory.UpdatedAt
        );
    }

    public async Task<List<InventoryTransactionDto>> GetInventoryTransactionsAsync(Guid? productId = null)
    {
        var query = _db.InventoryTransactions.AsQueryable();
        if (productId.HasValue) query = query.Where(t => t.ProductId == productId.Value);

        var items = await query
            .Join(_db.Products, t => t.ProductId, p => p.Id, (t, p) => new { t, p.Name })
            .OrderByDescending(x => x.t.CreatedAt)
            .Take(200)
            .Select(x => new InventoryTransactionDto(
                x.t.Id,
                x.t.ProductId,
                x.Name,
                x.t.TransactionType,
                x.t.QuantityChange,
                x.t.PreviousQuantity,
                x.t.NewQuantity,
                x.t.ReferenceNumber,
                x.t.Notes,
                x.t.CreatedAt
            ))
            .ToListAsync();

        return items;
    }
}
