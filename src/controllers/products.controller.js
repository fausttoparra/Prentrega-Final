import ProductRepository from "../repositories/product.repository.js";

const productRepo = new ProductRepository();

export const listProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = "", query = "" } = req.query;

    const result = await productRepo.getAll({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      sort: sort || "",
      query: query || "",
    });

    return res.json({ status: "success", ...result });
  } catch (e) {
    return res
      .status(500)
      .json({ status: "error", error: e.message || "Error interno" });
  }
};

export const getProduct = async (req, res) => {
  try {
    const prod = await productRepo.getById(req.params.pid);
    if (!prod) {
      return res
        .status(404)
        .json({ status: "error", error: "Producto no encontrado" });
    }
    return res.json({ status: "success", payload: prod });
  } catch (e) {
    return res
      .status(500)
      .json({ status: "error", error: e.message || "Error interno" });
  }
};

export const createProduct = async (req, res) => {
  try {
    if (!req.body?.title || !req.body?.price) {
      return res
        .status(400)
        .json({ status: "error", error: "Faltan campos obligatorios" });
    }

    const prod = await productRepo.create(req.body);
    return res.status(201).json({ status: "success", payload: prod });
  } catch (e) {
    return res
      .status(400)
      .json({ status: "error", error: e.message || "No se pudo crear" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const prod = await productRepo.update(req.params.pid, req.body);
    if (!prod) {
      return res
        .status(404)
        .json({ status: "error", error: "Producto no encontrado" });
    }
    return res.json({ status: "success", payload: prod });
  } catch (e) {
    return res
      .status(500)
      .json({ status: "error", error: e.message || "Error interno" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await productRepo.delete(req.params.pid);
    if (!deleted) {
      return res
        .status(404)
        .json({ status: "error", error: "Producto no encontrado" });
    }
    return res.json({ status: "success" });
  } catch (e) {
    return res
      .status(500)
      .json({ status: "error", error: e.message || "Error interno" });
  }
};
