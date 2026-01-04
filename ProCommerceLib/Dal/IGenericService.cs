using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal;
using ProCommerce.Dal.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;


namespace ProCommerceLibrary.Dal
{
    public interface IGenericService<T> where T : class
    {
        AppDbContext AppDbContext { get; }

        DbSet<T> Table { get; }

        IQueryable<T> GetAll();
        T? GetById(int id);
        void Add(T entity);
        void Update(T entity);
        void Delete(int id);
        void Delete(T entity);
    }
}
