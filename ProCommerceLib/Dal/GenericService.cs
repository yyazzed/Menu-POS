using Microsoft.EntityFrameworkCore;
using ProCommerce.Dal;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ProCommerceLibrary.Dal
{
    public class GenericService<T> : IGenericService<T> where T : class
    {
        public readonly AppDbContext _context;

        public readonly DbSet<T> _table;

        public AppDbContext AppDbContext => _context;
        public DbSet<T> Table => _table;

        public GenericService(AppDbContext context)
        {
            _context = context;
            _table = _context.Set<T>();

        }
        public IQueryable<T> GetAll() => _table;

        public T? GetById(int id) => _table.Find(id);

        public void Update(T entity)
        {
            _table.Update(entity);
            _context.SaveChanges();
        }

        public void Add(T entity)
        {
            _table.Add(entity);
            _context.SaveChanges();
        }

        public void Delete(int id)
        {
            var entity = GetById(id);
            if (entity != null)
            {
                _table.Remove(entity);
                _context.SaveChanges();
            }
        }
        public void Delete(T entity)
        {
            _table.Remove(entity);
            _context.SaveChanges();
        }
    }
}