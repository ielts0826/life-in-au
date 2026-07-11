const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
const SCOPES = 'https://www.googleapis.com/auth/drive.appdata'
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest']

let gapiInited = false
let gisInited = false
let tokenClient = null

export const initGoogleAPI = () => {
  return new Promise((resolve) => {
    if (typeof gapi === 'undefined') {
      const script = document.createElement('script')
      script.src = 'https://apis.google.com/js/api.js'
      script.onload = () => {
        gapi.load('client', async () => {
          await gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: DISCOVERY_DOCS,
          })
          gapiInited = true
          resolve()
        })
      }
      document.body.appendChild(script)
    } else {
      resolve()
    }
  })
}

export const initGoogleIdentity = () => {
  return new Promise((resolve) => {
    if (typeof google === 'undefined') {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.onload = () => {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPES,
          callback: '',
        })
        gisInited = true
        resolve()
      }
      document.body.appendChild(script)
    } else {
      resolve()
    }
  })
}

export const signIn = () => {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      reject('Google Identity not initialized')
      return
    }

    tokenClient.callback = async (resp) => {
      if (resp.error) {
        reject(resp)
        return
      }
      resolve()
    }

    if (gapi.client.getToken() === null) {
      tokenClient.requestAccessToken({ prompt: 'consent' })
    } else {
      tokenClient.requestAccessToken({ prompt: '' })
    }
  })
}

export const signOut = () => {
  const token = gapi.client.getToken()
  if (token !== null) {
    google.accounts.oauth2.revoke(token.access_token)
    gapi.client.setToken('')
  }
}

export const isSignedIn = () => {
  return gapi.client.getToken() !== null
}

const DATA_FILE_NAME = 'expense-tracker-data.json'

const findDataFile = async () => {
  const response = await gapi.client.drive.files.list({
    spaces: 'appDataFolder',
    fields: 'files(id, name, modifiedTime)',
    q: `name='${DATA_FILE_NAME}'`
  })
  return response.result.files[0]
}

export const uploadData = async (data) => {
  const file = await findDataFile()
  const metadata = {
    name: DATA_FILE_NAME,
    mimeType: 'application/json'
  }

  const body = JSON.stringify({
    ...data,
    lastSync: new Date().toISOString()
  })

  if (file) {
    await gapi.client.request({
      path: `/upload/drive/v3/files/${file.id}`,
      method: 'PATCH',
      params: { uploadType: 'media' },
      body: body
    })
  } else {
    metadata.parents = ['appDataFolder']
    await gapi.client.request({
      path: '/upload/drive/v3/files',
      method: 'POST',
      params: { uploadType: 'multipart' },
      body: JSON.stringify({
        metadata: metadata,
        media: {
          mimeType: 'application/json',
          body: body
        }
      })
    })
  }
}

export const downloadData = async () => {
  const file = await findDataFile()
  if (!file) return null

  const response = await gapi.client.drive.files.get({
    fileId: file.id,
    alt: 'media'
  })

  return response.result
}

export const syncData = async (localData) => {
  const cloudData = await downloadData()

  if (!cloudData) {
    await uploadData(localData)
    return localData
  }

  const localTime = new Date(localData.lastSync || 0).getTime()
  const cloudTime = new Date(cloudData.lastSync || 0).getTime()

  if (cloudTime > localTime) {
    return cloudData
  } else if (localTime > cloudTime) {
    await uploadData(localData)
    return localData
  }

  return localData
}
