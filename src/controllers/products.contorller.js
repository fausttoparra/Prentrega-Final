import ProductRepository from '../repositories/product.repository.js';

const productRepo = new ProductRepository();

export const listProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '', query = '' } = req.query;
    const result = await productRepo.getAll({ page, limit, sort, query });
    res.json({ status: 'success', ...result });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
};

export const getProduct = async (req, res) => {
  const p = await productRepo.getById(req.params.pid);
  if (!p) return res.status(404).json({ status: 'error', error: 'No encontrado' });
  res.json({ status: 'success', payload: p });
};

export const createProduct = async (req, res) => {
  try {
    const prod = await productRepo.create(req.body);
    res.status(201).json({ status: 'success', payload: prod });
  } catch (e) {
    res.status(400).json({ status: 'error', error: e.message });
  }
};

export const updateProduct = async (req, res) => {
  const prod = await productRepo.update(req.params.pid, req.body);
  if (!prod) return res.status(404).json({ status: 'error', error: 'No encontrado' });
  res.json({ status: 'success', payload: prod });
};

export const deleteProduct = async (req, res) => {
  const del = await productRepo.delete(req.params.pid);
  if (!del) return res.status(404).json({ status: 'error', error: 'No encontrado' });
  res.json({ status: 'success' });
};
