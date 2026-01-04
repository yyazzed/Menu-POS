using Microsoft.EntityFrameworkCore;

using ProCommerce.Dal.Entities;
using ProCommerceLibrary.Dal;
using ProCommerceLibrary.Dal.Services;

namespace ProCommerce.Dal.Services.Implement
{
    public class WishListService : GenericService<WishList>, IWishlistService
    { 

        public WishListService(AppDbContext context) : base(context)
        {
          
        }

    }
}
