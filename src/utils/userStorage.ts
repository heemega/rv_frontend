// import axios from "axios";
//
//
// const USER_KEY = 'user';
//
// // const refreshUser = async (): Promise<void> => {
// //   try {
// //     const token = localStorage.getItem('token');
// //     if (!token) {
// //       return;
// //     }
// //     console.log('refreshUser called with token:', token);
// //     const resp = await axios.get(`${import.meta.env.VITE_BASE_URL}/users/me`, {
// //       headers: { Authorization: `Bearer ${token}` },
// //     });
// //
// //     const user = resp.data?.data.user ?? resp.data.user;
// //     localStorage.setItem(USER_KEY, JSON.stringify(user));
// //   } catch (err) {
// //     console.warn('refreshUser failed, preserving existing user:', err);
// //   }
// // };
//
// type RefreshFn = (() => Promise<void>) | null;
//
// let refreshFn: RefreshFn = refreshUser;
//
//
//
// export const registerUserRefresh = (fn: RefreshFn) => {
//   refreshFn = fn;
// };
//
// export const unregisterUserRefresh = () => {
//   refreshFn = null;
// };
//
// export const getUserFromStorage = <T = unknown>(): T | null => {
//   try {
//
//     const raw = localStorage.getItem(USER_KEY);
//     return raw
//       //? (JSON.parse(raw) as T) : null;
//   } catch {
//     return null;
//   }
// };
//
// /**
//  * Read cached user immediately, but always trigger a background refresh
//  * (if registered). Use this when you want immediate value but keep it updated.
//  */
// export const getUser = <T = unknown>(): T | null => {
//   const local = getUserFromStorage<T>();
//   console.log("getUserFromStorage")
//   // trigger refresh in background, do not await
//   if (refreshFn) {
//     console.log("refreshFn exists, calling refreshFn")
//     void refreshFn().catch(() => {
//       /* swallow errors; context handles auth failure if necessary */
//     });
//   } else {
//     console.log("refreshFn does not exist")
//   }
//   return local;
// };
//
// /**
//  * Force a network refresh via the registered function and return the fresh value.
//  * Use when you need the authoritative user from server.
//  */
// export const getFreshUser = async <T = unknown>(): Promise<T | null> => {
//   if (refreshFn) {
//     await refreshFn();
//   }
//   return getUserFromStorage<T>();
// };