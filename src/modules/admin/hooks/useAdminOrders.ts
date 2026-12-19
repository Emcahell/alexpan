import { useCallback, useEffect, useRef, useState } from 'react';
import type { Order, OrderStatus } from '../../../types/order';
import { buildOrderReadyWhatsAppUrl } from '../../../lib/whatsapp';
import { AdminSessionError } from '../services/auth';
import { deleteOrder, fetchOrders, updateOrderStatus } from '../services/adminOrders';

const POLL_INTERVAL_MS = 12_000;

function redirectToLogin() {
  window.location.replace('/admin/login');
}

function handleError(error: unknown, setError: (message: string) => void) {
  if (error instanceof AdminSessionError) {
    redirectToLogin();
    return;
  }
  setError(error instanceof Error ? error.message : 'Ocurrió un error inesperado.');
}

export function useAdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const mountedRef = useRef(true);
  const ordersRef = useRef<Order[]>([]);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const list = await fetchOrders();
      if (!mountedRef.current) return;
      ordersRef.current = list;
      setOrders(list);
      setError('');
    } catch (err) {
      if (!mountedRef.current) return;
      handleError(err, setError);
    } finally {
      if (mountedRef.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void load();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void load(true);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      mountedRef.current = false;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [load]);

  const markBusy = (id: string, busy: boolean) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const changeStatus = useCallback(
    async (id: string, status: OrderStatus, whatsappWindow?: Window | null): Promise<boolean> => {
      markBusy(id, true);
      try {
        await updateOrderStatus(id, status);
        const order = ordersRef.current.find((item) => item.id === id);
        if (mountedRef.current) {
          const next = ordersRef.current.map((item) =>
            item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item,
          );
          ordersRef.current = next;
          setOrders(next);
          setError('');
        }

        // Al pasar a "Hecho", avisar al cliente por WhatsApp con el pedido listo.
        if (status === 'hecho' && order) {
          const url = buildOrderReadyWhatsAppUrl(order);
          if (!url) {
            whatsappWindow?.close();
            setError('El pedido se marcó como hecho, pero el teléfono del cliente no es válido para WhatsApp.');
          } else if (whatsappWindow && !whatsappWindow.closed) {
            whatsappWindow.location.href = url;
          } else {
            window.location.assign(url);
          }
        } else {
          whatsappWindow?.close();
        }
        return true;
      } catch (err) {
        whatsappWindow?.close();
        if (mountedRef.current) handleError(err, setError);
        return false;
      } finally {
        if (mountedRef.current) markBusy(id, false);
      }
    },
    [],
  );

  const removeOrder = useCallback(async (id: string): Promise<boolean> => {
    markBusy(id, true);
    try {
      await deleteOrder(id);
      if (mountedRef.current) {
        const next = ordersRef.current.filter((order) => order.id !== id);
        ordersRef.current = next;
        setOrders(next);
        setError('');
      }
      return true;
    } catch (err) {
      if (mountedRef.current) handleError(err, setError);
      return false;
    } finally {
      if (mountedRef.current) markBusy(id, false);
    }
  }, []);

  return {
    orders,
    loading,
    error,
    busyIds,
    refresh: () => load(true),
    changeStatus,
    removeOrder,
  };
}
