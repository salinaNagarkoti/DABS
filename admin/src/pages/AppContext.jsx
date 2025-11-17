import { createContext } from "react";

export default AppContext = createContext()

const AppContextProvider = (props) => {
    const value = {

    }
    return (
        <AppContextProvider value={value}>
            {props.children}
        </AppContextProvider>
    )
}