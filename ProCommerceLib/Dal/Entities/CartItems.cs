
using ProCommerceLibrary.Dal.Services;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace ProCommerce.Dal.Entities
{ 
    public class CartItems : BaseEntity
    {
        public int CartId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; } = 1;

        [ForeignKey("CartId")]
        public Cart Cart { get; set; }
        
        [ForeignKey("ProductId")]
        public Products Product { get; set; } = null!;
    }
}
