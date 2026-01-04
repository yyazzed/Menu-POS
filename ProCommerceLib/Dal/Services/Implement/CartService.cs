using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal;
using ProCommerce.Dal.Entities;


namespace ProCommerceLibrary.Dal.Services.Implement
{
    public class CartService : GenericService<Cart>, ICartService
    {
        private readonly IProductsService _productService;
        private readonly IOrdersService _orderService;

        public CartService(AppDbContext context, IProductsService productService , IOrdersService ordersService) : base(context)
        {
            _productService = productService;
            _orderService = ordersService;
        }

        public Orders Checkout(int customerId, List<string> cartItems)
        {
            return null;
        }
    }
}
