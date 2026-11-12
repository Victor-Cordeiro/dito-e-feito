/** Uma reunião salva na pasta de dados: um arquivo Markdown por reunião. */
export interface MeetingFile {
  fileName: string
  path: string
  /** Data da última modificação, em ISO 8601. */
  modifiedAt: string
}

/** API que o preload expõe para a interface em `window.api`. */
export interface DitoApi {
  getDataDir: () => Promise<string>
  listMeetings: () => Promise<MeetingFile[]>
  openDataDir: () => Promise<void>
}
