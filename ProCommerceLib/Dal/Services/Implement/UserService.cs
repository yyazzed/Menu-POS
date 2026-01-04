using ProCommerce.Dal;
using ProCommerce.Dal.Services;
using ProCommerceLibrary.Dal.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ProCommerceLibrary.Dal.Services.Implement
{
    internal class UserService : GenericService<User>, IUserService

    {
        public UserService(AppDbContext context) : base(context)
        {
        }
    }
}
