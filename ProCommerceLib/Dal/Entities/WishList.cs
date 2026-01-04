using ProCommerceLibrary.Dal.Services;

namespace ProCommerce.Dal.Entities
{
    public class WishList : BaseEntity
    {
        public int CustomerId { get; set; }
        public int ProductId { get; set; }
        public Customers? Customer { get; set; }
        public Products? Product { get; set; }
    }
}
