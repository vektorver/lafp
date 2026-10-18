// Передаёт ошибки async-обработчиков в express
export const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
