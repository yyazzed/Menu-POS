using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using POS.Hubs;
using POS.Models;
using ProCommerce.Dal.Entities;
using ProCommerceLibrary.Dal.Services;

namespace POS.Controllers
{
    public class OrdersController : Controller
    {
        private readonly IOrdersService _ordersService;
        private readonly IHubContext<OrderHub> _hubContext;
        public OrdersController(IOrdersService ordersService, IHubContext<OrderHub> hubContext)
        {
            _ordersService = ordersService;
            _hubContext = hubContext;
        }

        public IActionResult Index()
        {
            var orders = _ordersService.GetAll()
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToList()
                .Select(o => new Order
                {
                    Id = o.Id,
                    TableId = o.TableId,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    OrderItems = o.OrderItems.Select(oi => new OrderItems
                    {
                        Id = oi.Id,
                        Name = oi.Product.Name,
                        Quantity = oi.Quantity,
                        Price = oi.Price
                    }).ToList()
                })
                .ToList();

            return View(orders);
        }



        [HttpGet]
        public IActionResult GetOrdersByStatus(string status)
        {
            var orders = _ordersService.GetAll()
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.Status == status)
                .OrderByDescending(o => o.OrderDate)
                .ToList()
                .Select(o => new POS.Models.Order
                {
                    Id = o.Id,
                    TableId = o.TableId,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    OrderItems = o.OrderItems.Select(oi => new OrderItems
                    {
                        Id = oi.Id,
                        Name = oi.Product.Name,
                        Quantity = oi.Quantity,
                        Price = oi.Price
                    }).ToList()
                });

            return PartialView("_OrdersListPartial", orders);
        }
        public class UpdateOrderStatusRequest
        {
            public int Id { get; set; }
            public string Status { get; set; }
        }

        [HttpPost]
        public async Task<IActionResult> UpdateOrderStatus([FromBody] UpdateOrderStatusRequest request)
        {
            Orders order = _ordersService.GetAll().FirstOrDefault(o => o.Id == request.Id);
            if (order == null)
            {
                return Json(new { success = false, message = "Order not found." });
            }
            order.Status = request.Status;
            _ordersService.Update(order);
            
            await _hubContext.Clients.Group($"order-{order.Id}")
                .SendAsync("ReceiveOrderStatus", order.Id, order.Status);

            return Json(new { success = true });
        }
        public IActionResult GetOrderDetails(int id)
        {
            var order = _ordersService.GetAll()
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefault(o => o.Id == id);

            if (order == null)
                return NotFound(new { success = false, message = "Order not found." });

            return Json(new
            {
                id = order.Id,
                tableId = order.TableId ?? 0,  
                orderDate = order.OrderDate.ToString("yyyy-MM-dd HH:mm"),
                totalAmount = order.TotalAmount,
                items = order.OrderItems.Select(oi => new
                {
                    id = oi.Id,
                    name = oi.Product.Name,
                    quantity = oi.Quantity,
                    price = oi.Price
                })
            });
        }
    }
}
