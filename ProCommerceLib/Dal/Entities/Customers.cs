using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProCommerce.Dal.Entities
{ 
    public class Customers : BaseEntity
    {
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Password { get; set; }
        public   ICollection<Cart> Cart { get; set; } = new List<Cart>();
    }
}
