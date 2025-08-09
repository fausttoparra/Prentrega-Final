import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/products.controller.js';
import { requireAuth, authorizeRoles } from '../middlewares/auth.js';

const router = Router();

router.get('/', listProducts);
router.get('/:pid', getProduct);

// Solo ADMIN puede crear/editar/borrar
router.post('/', requireAuth, authorizeRoles('admin'), createProduct);
router.put('/:pid', requireAuth, authorizeRoles('admin'), updateProduct);
router.delete('/:pid', requireAuth, authorizeRoles('admin'), deleteProduct);

export default router;
