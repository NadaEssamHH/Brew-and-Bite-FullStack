import { Router } from 'express';
import { orderController } from '../controllers/orderController';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

/**
 * Public routes (Guest Checkout — FR-13, FR-20):
 * Customers do NOT require an account to place or view their order.
 */
// FR-10–FR-13: Create order (Table Pickup with table #, or Instant Delivery with name, phone, address)
router.post('/', orderController.createOrder);

// Order lookup by ID
router.get('/:id', adminAuth as any, orderController.getOrderById);

/**
 * Admin route: View orders (protected by admin gate)
 */
router.get('/', adminAuth as any, orderController.getAllOrders);
router.patch('/:id', adminAuth as any, orderController.updateOrder);

export default router;

