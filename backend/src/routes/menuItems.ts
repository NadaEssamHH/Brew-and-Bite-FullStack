import { Router } from 'express';
import { menuItemController } from '../controllers/menuItemController';
import { adminAuth } from '../middleware/adminAuth';

const router = Router();

/**
 * Public routes: Customers browsing the catalog
 */
router.get('/', menuItemController.getAllMenuItems);
router.get('/owner', adminAuth as any, menuItemController.getAllMenuItems);
router.get('/:id', menuItemController.getMenuItemById);

/**
 * Admin routes (FR-15–FR-18): Protected by adminAuth middleware (OQ-12)
 */
// FR-15: Add menu item
router.post('/', adminAuth as any, menuItemController.createMenuItem);

// FR-15 & FR-18: Edit menu item (prices, descriptions, etc.)
router.put('/:id', adminAuth as any, menuItemController.updateMenuItem);

// FR-16: Toggle item availability ("Sold Out" toggle)
router.patch('/:id/availability', adminAuth as any, menuItemController.toggleAvailability);

// FR-17: Update daily specials
router.patch('/:id/special', adminAuth as any, menuItemController.toggleSpecial);

// FR-15: Remove menu item
router.delete('/:id', adminAuth as any, menuItemController.deleteMenuItem);

export default router;

