package grit.domain.group.livekit.service;

import io.livekit.server.RoomServiceClient;
import java.io.IOException;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import livekit.LivekitModels.ParticipantInfo;
import livekit.LivekitModels.Room;
import lombok.extern.slf4j.Slf4j;
import okhttp3.OkHttpClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import retrofit2.Call;
import retrofit2.Response;

@Slf4j
@Component
class LiveRoomDirectory {
    private final RoomServiceClient client;

    LiveRoomDirectory(@Value("${livekit.url}") String url, @Value("${livekit.api.key}") String key,
                      @Value("${livekit.api.secret}") String secret) {
        client = RoomServiceClient.createClient(url, key, secret,
                () -> new OkHttpClient.Builder().callTimeout(3, TimeUnit.SECONDS).build());
    }

    Map<String, Room> rooms(List<String> names) throws IOException {
        Map<String, Room> rooms = new HashMap<>();
        for (Room room : read(client.listRooms(names))) {
            if (room.getName().startsWith("group:") && room.getName().length() > 6) {
                rooms.put(room.getName(), room);
            }
        }
        return rooms;
    }

    List<ParticipantInfo> participants(String name) throws IOException {
        return read(client.listParticipants(name)).stream().filter(RoomPresenceStore::included).toList();
    }

    Map<String, Integer> counts(Collection<String> codes) {
        Map<String, Integer> counts = new HashMap<>();
        Map<String, Room> active;
        try {
            active = rooms(codes.stream().map(code -> "group:" + code).toList());
        } catch (IOException | RuntimeException failure) {
            log.warn("LiveKit room lookup failed", failure);
            return counts;
        }
        for (String code : codes) {
            String name = "group:" + code;
            try {
                counts.put(code, active.containsKey(name) ? participants(name).size() : 0);
            } catch (IOException | RuntimeException failure) {
                log.warn("LiveKit count lookup incomplete", failure);
            }
        }
        return counts;
    }

    private static <T> T read(Call<T> request) throws IOException {
        Response<T> response = request.execute();
        if (!response.isSuccessful() || response.body() == null) {
            if (response.errorBody() != null) response.errorBody().close();
            throw new IOException("LiveKit lookup failed with status " + response.code());
        }
        return response.body();
    }
}
