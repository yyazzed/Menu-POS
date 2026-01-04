using ProCommerce.Dal.Entities;
 
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace ProCommerceLibrary.Dal.Services
{
    public class Products : BaseEntity
    {
        public string? Name { get; set; }

        public decimal Price { get; set; } 

        public string? Image { get; set; }

        // Foreign Key
        public int CategoryId { get; set; }

        // Navigation Property
        public ProductCategory? Category { get; set; }
      
        
    }

}