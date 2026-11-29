// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract CertificateRegistry {

    address public owner;

    struct Certificate {
        address issuer;
        uint256 issuedAt;
        bool exists;
        bool revoked;
    }

    mapping(address => bool) public authorizedIssuers;
    mapping(bytes32 => Certificate) public certificates;

    // Events
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event IssuerAuthorized(address indexed issuer);
    event IssuerRemoved(address indexed issuer);
    event CertificateRegistered(bytes32 indexed certificateHash, address indexed issuer, uint256 timestamp);
    event CertificateRevoked(bytes32 indexed certificateHash, address indexed revokedBy);

    constructor() {
        owner = msg.sender;
        authorizedIssuers[msg.sender] = true;
    }

    // ========== Modifiers ==========
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender], "Unauthorized issuer");
        _;
    }

    // ========== Owner Functions ==========
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        require(newOwner != owner, "Already the owner");

        address oldOwner = owner;
        owner = newOwner;

        // New owner becomes authorized issuer
        authorizedIssuers[newOwner] = true;

        // Previous owner keeps issuer permission
        emit OwnershipTransferred(oldOwner, newOwner);
    }

    function authorizeIssuer(address issuer) external onlyOwner {
        require(issuer != address(0), "Invalid address");
        require(!authorizedIssuers[issuer], "Already authorized");
        authorizedIssuers[issuer] = true;
        emit IssuerAuthorized(issuer);
    }

    function removeIssuer(address issuer) external onlyOwner {
        require(issuer != owner, "Cannot remove owner");
        require(authorizedIssuers[issuer], "Not an issuer");
        authorizedIssuers[issuer] = false;
        emit IssuerRemoved(issuer);
    }

    // ========== Certificate Functions ==========
    function registerCertificate(bytes32 certificateHash) external onlyIssuer {
        require(certificateHash != bytes32(0), "Invalid hash");
        require(!certificates[certificateHash].exists, "Certificate already registered");

        certificates[certificateHash] = Certificate({
            issuer: msg.sender,
            issuedAt: block.timestamp,
            exists: true,
            revoked: false
        });

        emit CertificateRegistered(certificateHash, msg.sender, block.timestamp);
    }

    function verifyCertificate(bytes32 certificateHash) external view returns (bool) {
        Certificate memory cert = certificates[certificateHash];
        return cert.exists && !cert.revoked;
    }

    function revokeCertificate(bytes32 certificateHash) external {
        Certificate storage cert = certificates[certificateHash];

        require(cert.exists, "Certificate not found");
        require(!cert.revoked, "Already revoked");
        require(
            msg.sender == cert.issuer || msg.sender == owner,
            "Not authorized"
        );

        cert.revoked = true;
        emit CertificateRevoked(certificateHash, msg.sender);
    }

    function getCertificate(bytes32 certificateHash) external view returns (
        address issuer,
        uint256 issuedAt,
        bool exists,
        bool revoked
    ) {
        Certificate memory cert = certificates[certificateHash];
        return (cert.issuer, cert.issuedAt, cert.exists, cert.revoked);
    }
}