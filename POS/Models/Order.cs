using ProCommerce.Dal.Entities;

namespace POS.Models
{
    public class Order
    {

        public int Id { get; set; }
        public int? TableId { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; }

        public List<OrderItems> OrderItems { get; set; }
    }
    
}
