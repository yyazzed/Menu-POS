using ProCommerceLibrary.Dal.Services;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProCommerce.Dal.Entities
{ 
    public class ProductCategory : BaseEntity
    {
        public string? ProductCategoryName { get; set; }

        public ICollection<Products> Products { get; set; } = new List<Products>();
    }
}
