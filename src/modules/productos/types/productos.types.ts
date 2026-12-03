export type ProductoStatus = 1 | 0;

export type ProductoItem = {
  id: number;
  id_subcategoria: number | null;
  nombre_subcategoria?: string | null;
  id_categoria?: number;
  nombre_categoria?: string;
  id_unidad_medida: number;
  nombre_unidad_medida?: string;
  simbolo_unidad?: string;
  id_estacion?: number | null;
  nombre_estacion?: string | null;
  id_almacen_stock?: number | null;
  nombre_almacen?: string | null;
  nombre: string;
  descripcion?: string | null;
  tipo_producto: number;
  nombre_tipo_producto?: string;
  permite_venta?: boolean;
  requiere_receta?: boolean;
  requiere_estacion?: boolean;
  permite_stock_inicial?: boolean;
  precio_venta: number;
  costo_receta_calculado?: number;
  costo_unitario?: number;
  stock_actual?: number | null;
  afecto_igv: boolean;
  controla_stock: boolean;
  disponible_venta: boolean;
  tiempo_prep_min?: number | null;
  imagen_url?: string | null;
  estado: ProductoStatus;
  fecha_creacion?: string;
  fecha_modificacion?: string;
};

export type CategoriaItem = {
  id: number;
  nombre: string;
};

export type SubcategoriaItem = {
  id: number;
  id_categoria?: number;
  nombre: string;
};

export type UnidadMedidaItem = {
  id: number;
  codigo: string;
  codigo_sunat?: string;
  nombre: string;
  simbolo: string;
  es_fraccionable: boolean;
};

export type UnidadConversionItem = {
  id: number;
  id_unidad_origen: number;
  simbolo_origen: string;
  id_unidad_destino: number;
  simbolo_destino: string;
  factor: number;
};

export type UnidadesResponse = {
  unidades: UnidadMedidaItem[];
  conversiones: UnidadConversionItem[];
};

export type ProductoFormValues = {
  stock_inicial?: number;
  stock_minimo?: number;
  costo_inicial?: number;
  id_categoria?: number | null;
  /** Opcional: null deja el producto sin subcategoría. */
  id_subcategoria: number | null;
  id_unidad_medida: number;
  id_estacion?: number | null;
  id_almacen_stock?: number | null;
  nombre: string;
  descripcion?: string | null;
  tipo_producto: number;
  precio_venta: number;
  afecto_igv: boolean;
  controla_stock: boolean;
  disponible_venta: boolean;
  tiempo_prep_min?: number | null;
  imagen_url?: string | null;
};

export type ProductoStatusFilter = "todos" | "activos" | "inactivos";

export type ProductosResumen = {
  total: number;
  activos: number;
  inactivos: number;
};

export type ListProductosParams = {
  buscar?: string;
  pagina: number;
  limite: number;
  estado?: ProductoStatusFilter;
  tipo_producto?: number;
  id_subcategoria?: number;
  id_categoria?: number;
  /** Orden por nombre; sin valor, más recientes primero. */
  orden?: OrdenProductos;
};

/** asc: nombre de A a Z; desc: de Z a A. */
export type OrdenProductos = "asc" | "desc";

export type ListProductosResult = {
  registros: ProductoItem[];
  total: number;
  resumen?: ProductosResumen;
};

export type InsumoProcesadoItem = {
  id: number;
  nombre: string;
  id_unidad_medida: number;
  simbolo_unidad: string;
  precio_venta: number;
};
