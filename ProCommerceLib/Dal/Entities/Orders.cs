using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProCommerce.Dal.Entities
{ 
    public class Orders : BaseEntity
    {
        public  int? CustomerId { get; set; }
        public  DateTime OrderDate { get; set; } = DateTime.Now;
        public  decimal TotalAmount { get; set; }
        public int?  TableId { get; set; }
        public string Status { get; set; } = "Pending";
        public virtual ICollection<OrderItem> OrderItems { get; set; }
    }
}
