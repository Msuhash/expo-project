const ACCESS_TOKEN_KEY='expo_workspace_access_token'

function canUseStorage():boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !=='undefined'
}

export function getAccessToken():string | null {
    if(!canUseStorage()) return null;

    try {
        return window.localStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
        return null;
    }
}

export function setAccessToken(token:string): void {
    if(!canUseStorage()) return;

    try {
        window.localStorage.setItem(ACCESS_TOKEN_KEY,token);
    } catch {

    }
}

export function clearAccessToken(): void {
    if(!canUseStorage()) return;
    
    try {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    } catch {

    }
}
