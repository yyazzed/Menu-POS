using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal;
using ProCommerce.Dal.Entities;

namespace ProCommerceLibrary.Dal.Services.Implement
{
    public class ProductsService : GenericService<Products>, IProductsService
    {
        public ProductsService(AppDbContext context) : base(context)
        {

        }


        public IQueryable<Products> GetItems()
        {
            return _context.Products;
        }
    }


}
