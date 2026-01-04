using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal.Entities;
using ProCommerceLibrary.Dal;
using ProCommerceLibrary.Dal.Services;

namespace ProCommerce.Dal.Services.Implement
{
    public class CustomersService : GenericService<Customers>, ICustomersService
    {  
        public CustomersService(AppDbContext context) : base(context)
        { 
        }
    }
}
