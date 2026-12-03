import { apiDelete, apiGet, apiPatch, apiPost } from "@/shared/api/api-client";
import type {
  ImpactoTipoProducto,
  PermisosTipoProducto,
  TipoProducto,
  TipoProductoFormValues,
} from "../types/tipos-producto.types";

export function listTiposProducto(signal?: AbortSignal) {
  return apiGet<TipoProducto[]>("/tipos-producto", { signal });
}
export function getImpactoTipoProducto(id: number) {
  return apiGet<ImpactoTipoProducto>(`/tipos-producto/${id}/impacto`);
}
export function updatePermisosTipoProducto(id: number, permisos: PermisosTipoProducto) {
  return apiPatch<TipoProducto>(`/tipos-producto/${id}/permisos`, permisos);
}
export function renameTipoProducto(id: number, nombre: string) {
  return apiPatch<TipoProducto>(`/tipos-producto/${id}/nombre`, { nombre: nombre.trim() });
}
/** dado_de_baja: lo usaban productos dados de baja y quedó inactivo en vez de borrarse. */
export function deleteTipoProducto(id: number) {
  return apiDelete<{ id: number; nombre: string; dado_de_baja?: boolean }>(`/tipos-producto/${id}`);
}
export function createTipoProducto(values: TipoProductoFormValues) {
  return apiPost<TipoProducto>("/tipos-producto", {
    ...values,
    permite_stock_inicial: values.permite_stock_inicial && !values.requiere_receta,
    nombre: values.nombre.trim(),
  });
}
