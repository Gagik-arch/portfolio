import Api from './core/index';

class AudioApi extends Api {
    public constructor() {
        super({ subPathUrl: import.meta.env.VITE_MUSIC_API });
    }

    public Auth() {
        return this.Post<unknown>({
            url: '/request_token',
        });
    }

    public GetArtists() {
        return this.Get<unknown>({
            url: '/artist/pink-floyd',
        });
    }
}

const audioApi = new AudioApi();

export default audioApi;
