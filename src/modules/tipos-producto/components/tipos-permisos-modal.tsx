"use client";

import { useState } from "react";
import Checkbox from "@/components/form/input/Checkbox";
import Button from "@/components/ui/button/Button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/modal/ConfirmDialog";
import { ToastNotification } from "@/components/ui/toast/ToastNotification";
import { useTiposPermisos } from "../hooks/use-tipos-permisos";
import { contarPermisos, PERMISOS_TIPO, textoProductos } from "../utils/tipo-permisos";

export function TiposPermisosModal({
  onClose,
  onUpdated,
}: {
  onClose: () => void;
  onUpdated: () => void;
}) {
  const arbol = useTiposPermisos(onUpdated);
  const [colapsados, setColapsados] = useState<ReadonlySet<number>>(new Set());
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const ocupado = arbol.savingId !== null;
  /** Lo usan productos dados de baja: no se borra, se da de baja. */
  const bajaLogica = (arbol.porEliminar?.total_productos ?? 0) > 0;

  function alternar(id: number) {
    setColapsados((actuales) => {
      const siguientes = new Set(actuales);
      if (!siguientes.delete(id)) siguientes.add(id);
      return siguientes;
    });
  }

  // Escape también llega aquí con un diálogo encima: ese diálogo es el que debe cerrarse.
  function cerrar() {
    if (ocupado || arbol.pendiente || arbol.porEliminar || confirmarCierre) return;
    if (arbol.edicion) {
      arbol.cancelarNombre();
      return;
    }
    if (arbol.hayBorradores) setConfirmarCierre(true);
    else onClose();
  }

  return (
    <>
      <Modal isOpen onClose={cerrar} className="max-w-[560px] p-0 overflow-hidden flex flex-col">
        <div className="flex flex-col max-h-[85vh]">
          <div className="px-6 pt-6 pb-4 pr-14 border-b border-gray-100 dark:border-gray-800 shrink-0">
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              Permisos de tipos de producto
            </h4>
            <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Cada tipo define cómo se comportan sus productos: si se venden, si se preparan con
              receta, a qué estación se envían y si admiten stock inicial. Los cambios se aplican al
              crear o editar productos; los que ya existen no se modifican al guardar.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Usa el lápiz para cambiar el nombre. Solo puedes eliminar un tipo que no tenga
              productos activos; si lo usan productos dados de baja, se da de baja en lugar de
              borrarse.
            </p>
          </div>

          <div className="px-6 py-4 overflow-y-auto flex-1 min-h-0 space-y-3">
            {arbol.error && (
              <ToastNotification variant="error" title="No se pudo guardar" message={arbol.error} />
            )}
            {arbol.isLoading && (
              <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Cargando tipos...
              </p>
            )}
            {arbol.loadError && (
              <div className="py-8 text-center">
                <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">{arbol.loadError}</p>
                <Button size="sm" variant="outline" onClick={() => void arbol.recargar()}>
                  Reintentar
                </Button>
              </div>
            )}
            {!arbol.isLoading && !arbol.loadError && arbol.nodos.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Aún no hay tipos de producto.
              </p>
            )}

            <ul className="space-y-1">
              {arbol.nodos.map(({ tipo, actual, modificado }) => {
                const abierto = !colapsados.has(tipo.id);
                const guardando = arbol.savingId === tipo.id;
                const total = tipo.total_productos ?? 0;
                const activos = tipo.productos_activos ?? total;
                const deBaja = total - activos;
                const tituloProductos =
                  deBaja > 0
                    ? `${textoProductos(activos)} activos y ${deBaja} dado(s) de baja`
                    : undefined;
                return (
                  <li key={tipo.id}>
                    <div className="flex items-center gap-2">
                      {arbol.edicion?.id === tipo.id ? (
                        <form
                          className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1"
                          onSubmit={(e) => {
                            e.preventDefault();
                            void arbol.guardarNombre();
                          }}
                        >
                          <input
                            autoFocus
                            aria-label={`Nuevo nombre del tipo ${tipo.nombre}`}
                            value={arbol.edicion.nombre}
                            maxLength={150}
                            disabled={ocupado}
                            onChange={(e) => arbol.escribirNombre(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                e.stopPropagation();
                                arbol.cancelarNombre();
                              }
                            }}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-gray-300 bg-transparent px-3 text-sm font-semibold text-gray-800 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:text-white/90"
                          />
                          <button
                            type="submit"
                            disabled={ocupado}
                            aria-label="Guardar nombre"
                            title="Guardar nombre"
                            className="shrink-0 rounded-lg p-2 text-success-600 hover:bg-success-50 disabled:opacity-40 dark:hover:bg-success-500/15"
                          >
                            <Icon name={guardando ? "mdi:loading" : "mdi:check"} size={18} className={guardando ? "animate-spin" : undefined} />
                          </button>
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={arbol.cancelarNombre}
                            aria-label="Cancelar edición"
                            title="Cancelar"
                            className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-white/5"
                          >
                            <Icon name="mdi:close" size={18} />
                          </button>
                        </form>
                      ) : (
                      <button
                        type="button"
                        aria-expanded={abierto}
                        aria-controls={`permisos_tipo_${tipo.id}`}
                        onClick={() => alternar(tipo.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-white/5"
                      >
                        <Icon
                          name="mdi:chevron-right"
                          size={18}
                          className={`shrink-0 text-gray-400 transition-transform ${abierto ? "rotate-90" : ""}`}
                        />
                        <span className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                          {tipo.nombre}
                        </span>
                        <span
                          title={tituloProductos}
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            total > 0
                              ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                              : "bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400"
                          }`}
                        >
                          {textoProductos(activos)}
                          {deBaja > 0 ? ` (+${deBaja} de baja)` : ""}
                        </span>
                        <span className="ml-auto shrink-0 text-xs text-gray-500 dark:text-gray-400">
                          {contarPermisos(actual)} de {PERMISOS_TIPO.length} permisos
                        </span>
                      </button>
                      )}
                      {arbol.edicion?.id !== tipo.id && (
                        <button
                          type="button"
                          aria-label={`Editar nombre del tipo ${tipo.nombre}`}
                          title="Editar nombre"
                          disabled={ocupado || arbol.edicion !== null}
                          onClick={() => arbol.editarNombre(tipo)}
                          className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-white/5"
                        >
                          <Icon name="mdi:pencil-outline" size={18} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Eliminar tipo ${tipo.nombre}`}
                        title={
                          activos > 0
                            ? `No se puede eliminar: ${textoProductos(activos).toLowerCase()} activo(s) lo usan`
                            : deBaja > 0
                              ? `Dar de baja el tipo ${tipo.nombre} (solo lo usan productos dados de baja)`
                              : `Eliminar tipo ${tipo.nombre}`
                        }
                        disabled={ocupado || activos > 0}
                        onClick={() => arbol.pedirEliminar(tipo)}
                        className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-error-50 hover:text-error-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-gray-400 dark:hover:bg-error-500/15"
                      >
                        <Icon name="mdi:trash-can-outline" size={18} />
                      </button>
                      {modificado && (
                        <Button
                          size="sm"
                          disabled={ocupado}
                          onClick={() => void arbol.guardar(tipo)}
                          startIcon={
                            guardando ? <Icon name="mdi:loading" size={16} className="animate-spin" /> : undefined
                          }
                        >
                          {guardando ? "Guardando..." : "Guardar"}
                        </Button>
                      )}
                    </div>
                    {abierto && (
                      <ul
                        id={`permisos_tipo_${tipo.id}`}
                        className="ml-[17px] mb-2 space-y-2.5 border-l border-gray-200 py-1.5 pl-5 dark:border-gray-700"
                      >
                        {PERMISOS_TIPO.map(({ clave, etiqueta, ayuda }) => {
                          const bloqueado = clave === "permite_stock_inicial" && actual.requiere_receta;
                          return (
                            <li
                              key={clave}
                              title={bloqueado ? "No disponible en tipos que requieren receta" : undefined}
                            >
                              <Checkbox
                                id={`tipo_${tipo.id}_${clave}`}
                                label={etiqueta}
                                checked={actual[clave]}
                                disabled={ocupado || bloqueado}
                                onChange={(activo) => arbol.cambiar(tipo, clave, activo)}
                              />
                              <p className="mt-0.5 pl-8 text-xs leading-snug text-gray-500 dark:text-gray-400">
                                {ayuda}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="px-6 py-4 flex justify-end border-t border-gray-100 dark:border-gray-800 shrink-0">
            <Button size="sm" variant="outline" disabled={ocupado} onClick={cerrar}>
              Cerrar
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={arbol.pendiente !== null}
        onClose={arbol.cancelarPendiente}
        onConfirm={arbol.confirmarPendiente}
        isLoading={ocupado}
        variant="warning"
        title={`¿Guardar permisos de ${arbol.pendiente?.tipo.nombre ?? ""}?`}
        description={arbol.pendiente?.avisos.join(" ") ?? ""}
        confirmText="Guardar de todos modos"
      />
      <ConfirmDialog
        isOpen={arbol.porEliminar !== null}
        onClose={arbol.cancelarEliminar}
        onConfirm={arbol.confirmarEliminar}
        isLoading={ocupado}
        variant="danger"
        title={
          bajaLogica
            ? `¿Dar de baja el tipo ${arbol.porEliminar?.nombre ?? ""}?`
            : `¿Eliminar el tipo ${arbol.porEliminar?.nombre ?? ""}?`
        }
        description={
          bajaLogica
            ? "Solo lo usan productos dados de baja. El tipo quedará inactivo y ya no podrás elegirlo al crear productos; si reactivas uno de esos productos, su tipo se reactiva con él."
            : "No tiene productos asociados. Se eliminará de forma permanente y ya no podrás elegirlo al crear productos."
        }
        confirmText={bajaLogica ? "Dar de baja" : "Eliminar"}
      />
      <ConfirmDialog
        isOpen={confirmarCierre}
        onClose={() => setConfirmarCierre(false)}
        onConfirm={onClose}
        variant="warning"
        title="¿Descartar cambios?"
        description="Hay tipos con cambios sin guardar."
        confirmText="Descartar"
        cancelText="Seguir editando"
      />
    </>
  );
}
