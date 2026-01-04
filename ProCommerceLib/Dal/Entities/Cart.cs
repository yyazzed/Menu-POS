using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace ProCommerce.Dal.Entities
{
    public class Cart : BaseEntity
    {
        public int CustomerId { get; set; }

        [ForeignKey("CustomerId")]
        public Customers Customer { get; set; } = null!;
        public ICollection<CartItems> CartItems { get; set; } = new List<CartItems>();

    }
}
