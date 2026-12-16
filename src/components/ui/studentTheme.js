import { createContext, useContext } from 'react'
import '../../styles/student-panel.css'

export const StudentTheme = createContext(false)
export const useStudentTheme = () => useContext(StudentTheme)
