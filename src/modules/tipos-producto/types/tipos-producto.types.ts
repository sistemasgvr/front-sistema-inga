export interface TipoProducto {
  id: number;
  nombre: string;
  permite_venta: boolean;
  requiere_receta: boolean;
  requiere_estacion: boolean;
  permite_stock_inicial: boolean;
  /** Productos que usan el tipo, activos y dados de baja: si hay alguno no se puede eliminar. */
  total_productos?: number;
  productos_activos?: number;
}
export type TipoProductoFormValues = Omit<
  TipoProducto,
  "id" | "total_productos" | "productos_activos"
>;
export type PermisosTipoProducto = Omit<TipoProductoFormValues, "nombre">;
export interface ImpactoTipoProducto {
  total: number;
  sin_receta: number;
  sin_estacion: number;
  en_venta: number;
}
