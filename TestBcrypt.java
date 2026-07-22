import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class TestBcrypt {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        try {
            encoder.matches("admin123", "$2a$10$X8/XG1.mF7P8/Uj4M8.K6.X8.X8.X8.X8.X8.X8.X8.X8.X8.X8.X8");
            System.out.println("Match? " + encoder.matches("admin123", "$2a$10$X8/XG1.mF7P8/Uj4M8.K6.X8.X8.X8.X8.X8.X8.X8.X8.X8.X8.X8"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
