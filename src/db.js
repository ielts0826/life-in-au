import dayjs from 'dayjs'

const DB_NAME = 'ExpenseTrackerDB'
const DB_VERSION = 1

let db = null

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const db = event.target.result

      if (!db.objectStoreNames.contains('semesters')) {
        const semesterStore = db.createObjectStore('semesters', { keyPath: 'id', autoIncrement: true })
        semesterStore.createIndex('name', 'name', { unique: true })
      }

      if (!db.objectStoreNames.contains('accounts')) {
        const accountStore = db.createObjectStore('accounts', { keyPath: 'id', autoIncrement: true })
        accountStore.createIndex('name', 'name', { unique: false })
      }

      if (!db.objectStoreNames.contains('fixedExpenses')) {
        const fixedStore = db.createObjectStore('fixedExpenses', { keyPath: 'id', autoIncrement: true })
        fixedStore.createIndex('semesterId', 'semesterId', { unique: false })
      }

      if (!db.objectStoreNames.contains('transactions')) {
        const transactionStore = db.createObjectStore('transactions', { keyPath: 'id', autoIncrement: true })
        transactionStore.createIndex('date', 'date', { unique: false })
        transactionStore.createIndex('semesterId', 'semesterId', { unique: false })
        transactionStore.createIndex('accountId', 'accountId', { unique: false })
      }

      if (!db.objectStoreNames.contains('tuitions')) {
        const tuitionStore = db.createObjectStore('tuitions', { keyPath: 'id', autoIncrement: true })
        tuitionStore.createIndex('semesterId', 'semesterId', { unique: false })
      }

      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' })
      }
    }
  })
}

const getStore = (storeName, mode = 'readonly') => {
  return db.transaction([storeName], mode).objectStore(storeName)
}

export const initDB = async () => {
  if (!db) {
    await openDB()
  }
  return db
}

export const addItem = async (storeName, item) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName, 'readwrite')
    const request = store.add(item)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const updateItem = async (storeName, item) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName, 'readwrite')
    const request = store.put(item)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const deleteItem = async (storeName, id) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName, 'readwrite')
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export const getAllItems = async (storeName) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName)
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const getItemById = async (storeName, id) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName)
    const request = store.get(id)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const getItemsByIndex = async (storeName, indexName, value) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore(storeName)
    const index = store.index(indexName)
    const request = index.getAll(value)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const getSetting = async (key) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore('settings')
    const request = store.get(key)
    request.onsuccess = () => resolve(request.result?.value)
    request.onerror = () => reject(request.error)
  })
}

export const setSetting = async (key, value) => {
  await initDB()
  return new Promise((resolve, reject) => {
    const store = getStore('settings', 'readwrite')
    const request = store.put({ key, value })
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}
