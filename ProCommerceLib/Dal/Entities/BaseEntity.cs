using System.ComponentModel.DataAnnotations;

namespace ProCommerce.Dal.Entities
{
    public abstract class BaseEntity
    {

        [Key]
        public int Id { get; set; }
    }
}
