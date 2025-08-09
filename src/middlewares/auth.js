import passport from 'passport';

export const requireAuth = passport.authenticate('current', { session: false });

export const authorizeRoles = (...roles) => (req, res, next) => {
  const role = req.user?.role;
  if (!role || !roles.includes(role)) {
    return res.status(403).json({ status: 'error', error: 'Forbidden' });
  }
  next();
};

// El user solo puede operar su propio carrito
export const requireCartOwner = (req, res, next) => {
  const cid = req.params.cid;
  if (!req.user?.cart || req.user.cart.toString() !== cid) {
    return res.status(403).json({ status: 'error', error: 'Solo tu propio carrito' });
  }
  next();
};
