namespace ProCommerceLibrary.Dal.Services
{
    public interface IProductsService : IGenericService<Products>
    {
        IQueryable<Products> GetItems();
     }
}
