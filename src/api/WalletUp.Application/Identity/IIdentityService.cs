using WalletUp.Application.Auth.Commands.Register;
using WalletUp.Application.Identity.Commands.GoogleLogin;
using WalletUp.Application.Identity.Commands.Login;
using WalletUp.Application.Identity.Dtos;
using WalletUp.Domain.Common;

namespace WalletUp.Application.Identity;

public interface IIdentityService
{
    Task<ResultT<TokenDto>>  Register(RegisterCommand command);
    Task<ResultT<TokenDto>>  Login(LoginCommand command);
    Task<ResultT<TokenDto>> GoogleLogin(GoogleLoginCommand command);
    Task<ResultT<TokenDto>> Refresh(TokenDto tokenModel);
    Task<Result> DeleteUser(Guid userId);
    Task<UserSummary?> FindUserByEmail(string email);
    Task<IReadOnlyDictionary<Guid, UserSummary>> GetUsers(IEnumerable<Guid> userIds);
    Task<Result> Logout();
    Task<Result> CompleteOnboarding(Guid userId);
    Task<Result> ForgotPassword(string email);
    Task<Result> VerifyOtp(string email, string otpCode);
    Task<Result> ResetPassword(string email, string otpCode, string newPassword);
}