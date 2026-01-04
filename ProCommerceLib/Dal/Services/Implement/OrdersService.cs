using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal.Entities;
using ProCommerceLibrary.Dal;
using ProCommerceLibrary.Dal.Services;

namespace ProCommerce.Dal.Services.Implement
{
    public class OrdersService : GenericService<Orders>, IOrdersService
    { 
        public OrdersService(AppDbContext context) : base(context)
        {

        }
    }
}
