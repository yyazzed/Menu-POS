using ProCommerce.Dal;
using ProCommerce.Dal.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ProCommerceLibrary.Dal.Services.Implement
{
    public class CategoriesService : GenericService<ProductCategory>, ICategoriesService
    {
        public CategoriesService(AppDbContext context) : base(context)
        {

        }
    }
}
